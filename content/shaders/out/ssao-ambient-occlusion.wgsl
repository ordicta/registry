struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn lookAt_0( ro_0 : vec3<f32>,  ta_0 : vec3<f32>) -> mat3x3<f32>
{
    var f_0 : vec3<f32> = normalize(ta_0 - ro_0);
    var r_0 : vec3<f32> = normalize(cross(vec3<f32>(0.0f, 1.0f, 0.0f), f_0));
    return mat3x3<f32>(r_0, cross(f_0, r_0), f_0);
}

fn camRay_0( uv_0 : vec2<f32>,  fov_0 : f32) -> vec3<f32>
{
    return normalize(vec3<f32>(uv_0, fov_0));
}

fn sphHit_0( ro_1 : vec3<f32>,  rd_0 : vec3<f32>,  c_0 : vec3<f32>,  r_1 : f32) -> f32
{
    var oc_0 : vec3<f32> = ro_1 - c_0;
    var b_0 : f32 = dot(oc_0, rd_0);
    var h_0 : f32 = b_0 * b_0 - dot(oc_0, oc_0) + r_1 * r_1;
    if((h_0 < 0.0f))
    {
        return -1.0f;
    }
    return - b_0 - sqrt(h_0);
}

struct Hit_0
{
     t_0 : f32,
     p_0 : vec3<f32>,
     n_0 : vec3<f32>,
     id_0 : f32,
};

fn studioHit_0( ro_2 : vec3<f32>,  rd_1 : vec3<f32>,  t_1 : f32) -> Hit_0
{
    var h_1 : Hit_0;
    h_1.t_0 = 1.0e+09f;
    h_1.id_0 = -1.0f;
    h_1.p_0 = vec3<f32>(0.0f, 0.0f, 0.0f);
    const _S1 : vec3<f32> = vec3<f32>(0.0f, 1.0f, 0.0f);
    h_1.n_0 = _S1;
    var _S2 : f32 = rd_1.y;
    var _S3 : bool;
    if((_S2 < -9.9999997473787516e-05f))
    {
        var tp_0 : f32 = - ro_2.y / _S2;
        if((tp_0 > 0.0f))
        {
            _S3 = (tp_0 < (h_1.t_0));
        }
        else
        {
            _S3 = false;
        }
        if(_S3)
        {
            h_1.t_0 = tp_0;
            h_1.id_0 = 0.0f;
            h_1.n_0 = _S1;
        }
    }
    const c1_0 : vec3<f32> = vec3<f32>(-1.1000000238418579f, 0.69999998807907104f, 0.20000000298023224f);
    var s1_0 : f32 = sphHit_0(ro_2, rd_1, c1_0, 0.69999998807907104f);
    if((s1_0 > 0.0f))
    {
        _S3 = (s1_0 < (h_1.t_0));
    }
    else
    {
        _S3 = false;
    }
    if(_S3)
    {
        h_1.t_0 = s1_0;
        h_1.id_0 = 1.0f;
        var _S4 : vec3<f32> = ro_2 + rd_1 * vec3<f32>(s1_0);
        h_1.p_0 = _S4;
        h_1.n_0 = (_S4 - c1_0) / vec3<f32>(0.69999998807907104f);
    }
    var c2_0 : vec3<f32> = vec3<f32>(0.60000002384185791f + 0.30000001192092896f * sin(t_1 * 0.60000002384185791f), 0.55000001192092896f, -0.80000001192092896f);
    var s2_0 : f32 = sphHit_0(ro_2, rd_1, c2_0, 0.55000001192092896f);
    if((s2_0 > 0.0f))
    {
        _S3 = (s2_0 < (h_1.t_0));
    }
    else
    {
        _S3 = false;
    }
    if(_S3)
    {
        h_1.t_0 = s2_0;
        h_1.id_0 = 2.0f;
        var _S5 : vec3<f32> = ro_2 + rd_1 * vec3<f32>(s2_0);
        h_1.p_0 = _S5;
        h_1.n_0 = (_S5 - c2_0) / vec3<f32>(0.55000001192092896f);
    }
    const c3_0 : vec3<f32> = vec3<f32>(1.5f, 0.40000000596046448f, 0.80000001192092896f);
    var s3_0 : f32 = sphHit_0(ro_2, rd_1, c3_0, 0.40000000596046448f);
    if((s3_0 > 0.0f))
    {
        _S3 = (s3_0 < (h_1.t_0));
    }
    else
    {
        _S3 = false;
    }
    if(_S3)
    {
        h_1.t_0 = s3_0;
        h_1.id_0 = 3.0f;
        var _S6 : vec3<f32> = ro_2 + rd_1 * vec3<f32>(s3_0);
        h_1.p_0 = _S6;
        h_1.n_0 = (_S6 - c3_0) / vec3<f32>(0.40000000596046448f);
    }
    if((h_1.id_0) == 0.0f)
    {
        h_1.p_0 = ro_2 + rd_1 * vec3<f32>(h_1.t_0);
    }
    return h_1;
}

fn studioSky_0( rd_2 : vec3<f32>) -> vec3<f32>
{
    var _S7 : f32 = rd_2.y;
    var _S8 : vec3<f32> = mix(vec3<f32>(0.55000001192092896f, 0.62000000476837158f, 0.72000002861022949f), vec3<f32>(0.15999999642372131f, 0.25999999046325684f, 0.47999998927116394f), vec3<f32>(saturate(_S7 * 1.3999999761581421f)));
    var c_1 : vec3<f32>;
    if((_S7 < 0.0f))
    {
        c_1 = vec3<f32>(0.30000001192092896f, 0.28999999165534973f, 0.2800000011920929f);
    }
    else
    {
        c_1 = _S8;
    }
    return c_1;
}

fn sphShadow_0( p_1 : vec3<f32>,  l_0 : vec3<f32>,  t_2 : f32) -> f32
{
    var o_0 : vec3<f32> = p_1 + l_0 * vec3<f32>(0.0099999997764825821f);
    var sh_0 : f32;
    if(((sphHit_0(o_0, l_0, vec3<f32>(-1.1000000238418579f, 0.69999998807907104f, 0.20000000298023224f), 0.69999998807907104f)) > 0.0f))
    {
        sh_0 = 0.0f;
    }
    else
    {
        sh_0 = 1.0f;
    }
    if(((sphHit_0(o_0, l_0, vec3<f32>(0.60000002384185791f + 0.30000001192092896f * sin(t_2 * 0.60000002384185791f), 0.55000001192092896f, -0.80000001192092896f), 0.55000001192092896f)) > 0.0f))
    {
        sh_0 = 0.0f;
    }
    if(((sphHit_0(o_0, l_0, vec3<f32>(1.5f, 0.40000000596046448f, 0.80000001192092896f), 0.40000000596046448f)) > 0.0f))
    {
        sh_0 = 0.0f;
    }
    return sh_0;
}

fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn floorCheck_0( p_2 : vec3<f32>) -> vec3<f32>
{
    return mix(vec3<f32>(0.62000000476837158f, 0.60000002384185791f, 0.56000000238418579f), vec3<f32>(0.30000001192092896f, 0.30000001192092896f, 0.31999999284744263f), vec3<f32>(modf1_0(floor(p_2.x) + floor(p_2.z), 2.0f)));
}

fn studioAlbedo_0( p_3 : vec3<f32>,  id_1 : f32) -> vec3<f32>
{
    if((id_1 < 0.5f))
    {
        return floorCheck_0(p_3);
    }
    if((id_1 < 1.5f))
    {
        return vec3<f32>(0.85000002384185791f, 0.2199999988079071f, 0.15999999642372131f);
    }
    if((id_1 < 2.5f))
    {
        return vec3<f32>(0.92000001668930054f, 0.75f, 0.2199999988079071f);
    }
    return vec3<f32>(0.18000000715255737f, 0.55000001192092896f, 0.77999997138977051f);
}

fn studioColour_0( ro_3 : vec3<f32>,  rd_3 : vec3<f32>,  t_3 : f32,  depth_0 : ptr<function, f32>) -> vec3<f32>
{
    var h_2 : Hit_0 = studioHit_0(ro_3, rd_3, t_3);
    (*depth_0) = h_2.t_0;
    if(((h_2.id_0) < 0.0f))
    {
        (*depth_0) = 1.0e+09f;
        return studioSky_0(rd_3) * vec3<f32>(1.2000000476837158f);
    }
    var l_1 : vec3<f32> = normalize(vec3<f32>(0.5f, 0.85000002384185791f, 0.34999999403953552f));
    var _S9 : vec3<f32> = h_2.p_0 + h_2.n_0 * vec3<f32>(0.0020000000949949026f);
    var sh_1 : f32 = sphShadow_0(_S9, l_1, t_3);
    var col_0 : vec3<f32> = studioAlbedo_0(h_2.p_0, h_2.id_0) * vec3<f32>((0.18000000715255737f + 0.81999999284744263f * saturate(dot(h_2.n_0, l_1)) * sh_1)) + vec3<f32>((pow(saturate(dot(h_2.n_0, normalize(l_1 - rd_3))), 48.0f) * sh_1 * 0.5f));
    var col_1 : vec3<f32>;
    if(((h_2.id_0) > 2.5f))
    {
        var rr_0 : vec3<f32> = reflect(rd_3, h_2.n_0);
        var h2_0 : Hit_0 = studioHit_0(_S9, rr_0, t_3);
        if(((h2_0.id_0) < 0.0f))
        {
            col_1 = studioSky_0(rr_0);
        }
        else
        {
            col_1 = studioAlbedo_0(h2_0.p_0, h2_0.id_0) * vec3<f32>((0.20000000298023224f + 0.80000001192092896f * saturate(dot(h2_0.n_0, l_1))));
        }
        col_1 = mix(col_0, col_1, vec3<f32>(0.55000001192092896f));
    }
    else
    {
        col_1 = col_0;
    }
    return col_1;
}

fn studioPixel_0( frag_0 : vec2<f32>,  res_0 : vec2<f32>,  t_4 : f32,  depth_1 : ptr<function, f32>) -> vec3<f32>
{
    const ro_4 : vec3<f32> = vec3<f32>(0.0f, 2.0f, 5.1999998092651367f);
    var _S10 : vec3<f32> = studioColour_0(ro_4, (((camRay_0((vec2<f32>(2.0f) * frag_0 - res_0) / vec2<f32>(res_0.y), 1.7999999523162842f)) * (lookAt_0(ro_4, vec3<f32>(0.10000000149011612f, 0.5f, 0.0f))))), t_4, &((*depth_1)));
    return _S10;
}

fn hash21_0( p_4 : vec2<f32>) -> f32
{
    var _S11 : f32 = p_4.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S11, p_4.y, _S11) * vec3<f32>(0.1031000018119812f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.x + q_1.y) * q_1.z);
}

fn aoAt_0( frag_1 : vec2<f32>,  res_1 : vec2<f32>,  t_5 : f32) -> f32
{
    var dc_0 : f32;
    var _S12 : vec3<f32> = studioPixel_0(frag_1, res_1, t_5, &(dc_0));
    if((dc_0 > 1.0e+08f))
    {
        return 1.0f;
    }
    var _S13 : f32 = 40.0f * (5.0f / dc_0) * res_1.y / 270.0f;
    var _S14 : f32 = hash21_0(frag_1) * 6.2831854820251465f;
    var i_0 : i32 = i32(0);
    var occ_0 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(24)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(i_0);
        var a_0 : f32 = fi_0 * 2.3999629020690918f + _S14;
        var ds_0 : f32;
        var _S15 : vec3<f32> = studioPixel_0(frag_1 + vec2<f32>(cos(a_0), sin(a_0)) * vec2<f32>((_S13 * sqrt((fi_0 + 0.5f) / 24.0f))), res_1, t_5, &(ds_0));
        var occ_1 : f32 = occ_0 + step(0.014999999664723873f * dc_0, dc_0 - ds_0) * smoothstep(0.0f, 1.0f, 0.60000002384185791f * dc_0 / (abs(dc_0 - ds_0) * 8.0f + 0.0010000000474974513f));
        i_0 = i_0 + i32(1);
        occ_0 = occ_1;
    }
    return 1.0f - occ_0 / 24.0f * 0.94999998807907104f;
}

fn lookDir_0( ro_5 : vec3<f32>,  ta_1 : vec3<f32>,  c_2 : vec3<f32>) -> vec3<f32>
{
    var f_1 : vec3<f32> = normalize(ta_1 - ro_5);
    var r_2 : vec3<f32> = normalize(cross(vec3<f32>(0.0f, 1.0f, 0.0f), f_1));
    return normalize(r_2 * vec3<f32>(c_2.x) + cross(f_1, r_2) * vec3<f32>(c_2.y) + f_1 * vec3<f32>(c_2.z));
}

fn gammaOut_0( c_3 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_3), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_2 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var y_1 : i32 = i32(-1);
    var ao_0 : f32 = 0.0f;
    loop
    {
        if((y_1 <= i32(1)))
        {
        }
        else
        {
            break;
        }
        var x_1 : i32 = i32(-1);
        loop
        {
            if((x_1 <= i32(1)))
            {
            }
            else
            {
                break;
            }
            var ao_1 : f32 = ao_0 + aoAt_0(fragCoord_0 + vec2<f32>(f32(x_1), f32(y_1)) * vec2<f32>(1.5f), res_2, time_1);
            x_1 = x_1 + i32(1);
            ao_0 = ao_1;
        }
        y_1 = y_1 + i32(1);
    }
    var ao_2 : f32 = ao_0 / 9.0f;
    const ro_6 : vec3<f32> = vec3<f32>(0.0f, 2.0f, 5.1999998092651367f);
    var rd_4 : vec3<f32> = lookDir_0(ro_6, vec3<f32>(0.10000000149011612f, 0.5f, 0.0f), camRay_0((vec2<f32>(2.0f) * fragCoord_0 - res_2) / vec2<f32>(res_2.y), 1.7999999523162842f));
    var h_3 : Hit_0 = studioHit_0(ro_6, rd_4, time_1);
    var col_2 : vec3<f32>;
    if(((h_3.id_0) < 0.0f))
    {
        col_2 = studioSky_0(rd_4);
    }
    else
    {
        col_2 = studioAlbedo_0(h_3.p_0, h_3.id_0) * vec3<f32>((0.34999999403953552f + 0.64999997615814209f * saturate(h_3.n_0.y * 0.5f + 0.5f))) * vec3<f32>(pow(saturate(ao_2), 2.5f));
    }
    return vec4<f32>(gammaOut_0(col_2), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S16 : f32 = pos_0.x;
    var _S17 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S17 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S17 = pos_0.y;
    }
    var _S18 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S16, _S17), u_0.resolution_0, u_0.time_0) );
    return _S18;
}

