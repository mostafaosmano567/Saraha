








export const findOne = async ({model,filter,options={} }={})=>{
    return await model.findOne(filter,options)
}

export const create=async ({model,data})=>{
    return await model.create([data])
}
export const update=async({model,filter,newData,options={}})=>{
    return await model.findOneAndUpdate(filter,{$set:newData},options,{returnDocument: "after",runValidators: true})
}

export const findById = async ({model,id,options={}}={})=>{
    return await model.findById(id,options)
}

export const find = async ({ model, filter, options = {} }) => {
    const data = model.find(filter);

    if (options.limit !== undefined)
        data.limit(options.limit);

    if (options.skip !== undefined)
        data.skip(options.skip);

    if (options.sort)
        data.sort(options.sort);

    if (options.populate)
        data.populate(options.populate);

    return data.exec();
};
